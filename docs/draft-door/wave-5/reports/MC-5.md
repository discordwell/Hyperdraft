# MC-5 report: a Minecraft card that names a target takes one its text allows

Branch `hd-w5/MC-5`, base `876b2401914e0e6478f44cd9dac55ba9a194e253` (wave 5's base on `hd-bots`). Scratch paths below are relative to the run's scratch folder (`hd/w5/MC-5/`).

## What a player or a caller sees now

- A person's Play on a card that names a target lights what the card may hit, on the board (the opponent's mobs, your mobs, the opponent's grid cards, the opponent's name and HP), each titled `Target <name>`; a click plays the card there. Escape, a second click on the card, End Turn or the turn passing back out with nothing sent. A drop on a column starts the same pick; no play sends a column.
- A card with no legal target now: its Play is disabled with `No legal target` and it has no drop zone; the engine refuses it with `No legal target for <card>`.
- The engine refuses a wrong, missing or unneeded target before the cell and the cost, so a refused play spends nothing (table below).
- "Deal N to a target" reaches the opponent's mobs too; "a target mob" reaches either side's mobs and nothing else (Disfigure no longer hits a Wall or the avatar).
- The legacy bot names only a listed target: an "enemy target" card where its attacks go, any other card the opponent's strongest listed mob (its own for a grant). It keeps a mob-only card with nothing to aim at.
- `mode_state.targets` in each client state; Scout New Biome logs `MC_EXPLORE_BIOME` once.

## Commits

| Commit | Step | Subject |
|---|---|---|
| `1a2ef8f18efcdb5ca37751474a2201cc2518e8f4` | 1 | feat(minecraft): each card that names a target declares its rule |
| `1f97187831bcd48111bbe8e3f8410a61bf49cffd` | 2 | fix(minecraft-ai): the legacy bot names only a target its card allows |
| `5de82f0e097ee1b7ee19cacbda1233a019d7ef19` | 3 | fix(minecraft): a play takes its target with it, and a wrong one is refused |
| `60eca22e62a36fe7fa72a1bb0fd7565892460396` | 4 | fix(minecraft): Scout New Biome writes its explore event once |
| `d315b280e44b945b6010500fe1cddd34cf0baac4` | 5 | feat(minecraft-server): tell the client each hand card's targets |
| `f7ad65bffe95bbb61487f407b36864df5bf95fc4` | 6 | feat(minecraft-client): pick a card's target on the board before it is played |
| `ad0e8fc401b2fdcd0b0b7b341266cd2db7d3a787` | 7 | docs(minecraft): say how a card takes its target, in the rules sheet and the Ultra prompt |
| `6caf24735c3a763773da745a9fc616746f31427b` | proof 1 | test(minecraft): build the census's rules inside its test (so each new test fails at the base for its own reason, not the whole module at import) |
| this report's commit | report | docs(draft-door): MC-5 report |

## Files changed (`git diff --numstat 876b2401..6caf24735`)

| File | + | − |
|---|---|---|
| `src/engine/minecraft.py` | 159 | 13 |
| `src/engine/minecraft_turn.py` | 0 | 1 |
| `src/cards/minecraft/alpha.py` | 10 | 6 |
| `src/cards/minecraft/effects.py` | 30 | 90 |
| `src/cards/minecraft/horror.py` | 12 | 13 |
| `src/cards/minecraft/phyrexia.py` | 12 | 5 |
| `src/cards/minecraft/tricky_trials.py` | 10 | 12 |
| `src/ai/minecraft_adapter.py` | 37 | 5 |
| `src/server/modes/mc.py` | 16 | 2 |
| `frontend/src/hooks/useMinecraftGame.ts` | 13 | 4 |
| `frontend/src/hooks/useMinecraftGame.test.ts` | 16 | 1 |
| `frontend/src/components/game/MCGameBoard.tsx` | 126 | 29 |
| `frontend/src/components/game/MCGameBoard.test.tsx` | 121 | 1 |
| `frontend/src/data/rulesSheets/minecraft.md` | 4 | 0 |
| `prompts/ultra_ai/minecraft.md` | 1 | 1 |
| `tests/test_minecraft_targets.py` (new) | 488 | 0 |
| `tests/test_minecraft_effects.py` | 7 | 89 |
| `tests/test_minecraft_tricky_trials.py` | 0 | 52 |
| `tests/test_minecraft_tcg.py` | 12 | 6 |
| `tests/ai/minecraft/puzzle_setup.py` | 8 | 6 |
| total, 20 files | 1082 | 336 |

`MCGameView.tsx` needed no line: `onPlayCard={playCard}` type-checks with the new third argument. Nothing outside "Files you own" was touched.

## Step 0 at the base (no commit)

- Tests (step 0.1's command): `430 passed in 99.39s` (`step0_tests.base.txt`).
- The probe (`probe_targets.base.txt`): identical to the brief's 13 lines (Putrefy at the Bed accepted and spent, Fog Roll gives an enemy Zombie and a Wall Climb, Disfigure's prompt lists `('Cobblestone Wall', 'Mob')` and the avatar, the dropped Disfigure hits the Wall, Drag to the Dark spent on an Iron Golem, `MC_EXPLORE_BIOME in the event log: 2`, the bot's Fog Roll on the Wall).
- The bot-target probe (`probe_bot_targets.base.txt`): `36 targeted plays`; `8 mob-only plays at a non-mob [1003, 1007, 1008, 1011, 1015, 1020]`; three stale Wardens Warning targets.
- The digest, twice: `24 games, 538 turns, 9280 events`; run 1 and run 2 `cmp`-identical, and identical to the planner's `digest.base.run1.jsonl`.
- The recording: `minecraft.base.json` (66 decision points, 134 snapshots).
- ruff (`ruff.base.txt`): `src/ai/minecraft_adapter.py:653:37: F821 Undefined name GameObject`, `tests/test_minecraft_tcg.py:1574:5: F841`.
- Greps: `target_column` has 87 lines in `src tests scripts frontend/src prompts .claude` (`grep_target_column.base.txt`); `mc.play_card(` callers (`grep_play_card.base.txt`): `scripts/play/mc_wet_test.py:376`, `src/ai/minecraft_adapter.py:346`, `src/engine/minecraft_turn.py:202`, `tests/ai/minecraft/puzzle_setup.py:434` and test files. None but `minecraft_turn.py:208` and `modes/mc.py:81` passed `target_column` to `play_card`.

## The rules as built

The data shape (`src/engine/minecraft.py`):

```python
Reach = Literal["mob", "front", "avatar", "graveyard"]
Side = Literal["enemy", "own", "either"]

@dataclass(frozen=True)
class TargetRule:
    reaches: tuple[Reach, ...]           # where, in listing order
    side: Side = "enemy"                 # whose; "either" lists the opponent's first
    max_hp: Optional[int] = None         # at most this much HP left (hp_left)
    card_type: Optional[CardType] = None # only cards of this type
    subtype: Optional[str] = None        # only cards with this subtype
    untargeted: bool = False             # only cards that have no rule themselves
```

`target_choices(state: GameState, player_id: str, card: GameObject) -> Optional[list[str]]`, its docstring:

> What ``player_id`` may name as ``card``'s target if it plays the card now, in the order of the card's ``TargetRule``; None when the play names no target.
>
> None for a card with no rule. An action's list may be empty: the action cannot be played now. A mob with nothing to target is played with no target (None), and its "when played" effect does nothing. A mob or card is named by its object id, an avatar by its player's id.

Beside it, each word defined once: `opponent(state, player_id)` (moved from `effects.opponent`, which is deleted; every card file calls `mc.opponent`, and `avatar_attack` uses it), `battle_row(state, player_id)` (now also read by `effects.aoe_enemy_mobs`), `hp_left(obj, state)` (read by `_destroy_low_hp_mob`, `_possess_low_hp_mob`, `_wounded_destroy` and `glistening_oil_convert`, which read printed toughness before), `target_rule(card)`, `target_refusal(...)` and `targets(rule)`. No list is ordered by id value.

Each rule as declared:

| Rule | Declared as | Cards |
|---|---|---|
| An enemy target | `mc.ENEMY_TARGET = TargetRule(("mob", "front", "avatar"))` | TNT Blast, Voltage Surge, Wither Skull, Breeze Charge, Wind Burst, Ominous Bottle, Trial Cleave, Breeze Knockback, Redstone Spark, Copper Oxidation, Chain Reaction, Sonic Boom, Lava Bucket, Raid the Bed, Ender Pearl Toss, Dragon Breath; Breeze, Ominous Captain, Chamber Champion, Echo Warden, Ancient City Warden, Wither Raider (22) |
| A mob | `mc.ANY_MOB = TargetRule(("mob",), side="either")` | Disfigure, Putrefy, Herobrine World's Eye, Hex Parasite |
| A mob with 3 HP left or less | `TargetRule(("mob",), side="either", max_hp=3)` | Drag to the Dark, Wardens Warning |
| An enemy mob | `mc.ENEMY_MOB = TargetRule(("mob",))` | Skinwalker Wearer of Faces, The Mimicer |
| An enemy mob with 2 HP left or less | `TargetRule(("mob",), max_hp=2)` | Glistening Oil, Possession |
| One of your mobs | `mc.OWN_MOB = TargetRule(("mob",), side="own")` | Fog Roll, Bloodmoon Ritual, Compleat, Inkmoth Surge |
| A Compleated mob in your graveyard | `TargetRule(("graveyard",), side="own", card_type=MC_MOB, subtype="Compleated")` | Reanimate |
| An action in your graveyard that takes no target | `TargetRule(("graveyard",), side="own", card_type=MC_ACTION, untargeted=True)` | Yawgmoth's Will |
| A Block at the front of an enemy column | `TargetRule(("front",), card_type=MC_BLOCK)` | Piston Push |

How each card gets its rule: the hook that reads the target carries it, `mc.targets(rule)` setting `hook.mc_target`; `alpha._attach` copies the rule of whatever it sets as `mc_on_play` onto the card as `card_def.mc_target`, so every factory and every table-built card gets it. The carriers: `effects.damage_target` (`rule=` defaults to `ENEMY_TARGET`; Disfigure passes `mc.ANY_MOB`), `effects.grant_keyword` (`OWN_MOB`), `horror._destroy_low_hp_mob`, `_possess_low_hp_mob`, `_mimic_target_play`, `_skinwalker_play`, `phyrexia._glistening_oil`, `_compleat_target`, `_destroy_mob`, `_reanimate`, `_yawgmoths_will`, `_herobrine_play`, `tricky_trials._destroy_block`, `_wounded_destroy`, and `_trial_reward` when it deals damage. `alpha.py`'s hook list names `mc_target`. The census test (`test_each_card_that_reads_a_target_declares_its_rule_and_no_other_card_does`) checks the 39 and that no other card declares one.

## Refusal reasons this unit adds

Checked by `target_refusal` in this order, after "Card is not in hand" and "You do not control that card" and before the cell and the cost:

| Reason | The case | Test |
|---|---|---|
| `<card> takes no target` | A target named for a card whose play takes none (no rule, or a mob whose list is empty) | `test_a_target_named_for_a_card_that_takes_none_is_refused` |
| `No legal target for <card>` | An action whose list is empty now | `test_a_play_with_no_legal_target_is_refused_with_a_reason`; the two rewritten tcg tests |
| `Pick a target for <card>` | A rule that needs a target, none named | `test_a_play_that_needs_a_target_and_names_none_is_refused_and_opens_no_prompt`, `test_a_play_carries_no_column` |
| `<card> cannot target <name>` | A named target not in the list; `<name>` is the card's name, or the player's name for an avatar, or `that` for an unknown id | `test_putrefy_aimed_at_a_bed_or_an_avatar_is_refused_and_spends_nothing` and four more |

Each is under 8 words besides the names, as the brief words them. One consequence of the brief's order: Drag to the Dark or Glistening Oil aimed at an Iron Golem that is the only mob answers `No legal target for …` (the list is empty), not `… cannot target Iron Golem`; with a legal mob beside it, `… cannot target Iron Golem` (probe line 9, the tcg rewrites, `test_drag_to_the_dark_cannot_target_a_mob_with_more_than_3_hp_left`).

## Design calls as built

All eight as the brief makes them; none changed. 1: "a target" lists the opponent's battle-row mobs first, then each enemy column's front card, then the avatar; your own side is never listed. 2: "a target mob" and "any 1 mob" list either side's mobs, the opponent's first. 3: an HP cap leaves out a mob with more HP left (pumps count). 4: a mob with nothing to target is played with none; an action is refused. 5: Piston Push lists a Block at the front of an enemy column only. 6: Yawgmoth's Will lists only actions without a rule (comment at `_yawgmoths_will`). 7: Ominous Bottle asks for its target even with its trial off and then hits nothing. 8: Wardens Warning's rule has no "wounded" condition.

## Proofs

### 1. Each regression test fails at the base and passes at the head

Python: `git diff 876b2401..HEAD -- src/engine/minecraft.py src/engine/minecraft_turn.py src/cards/minecraft src/ai/minecraft_adapter.py src/server/modes/mc.py | git apply -R`, then `PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q -rA --tb=line tests/test_minecraft_targets.py`, then `git checkout --` those paths; `git status --short` printed nothing after.

| Test | Base (`proof1_py_base.txt`) | Head |
|---|---|---|
| `test_each_card_that_reads_a_target_declares_its_rule_and_no_other_card_does` | FAILED `AttributeError: … has no attribute 'TargetRule'` (expected) | PASSED |
| `test_what_each_rule_lists_and_in_what_order` | FAILED `… no attribute 'hp_left'` (expected: a new name) | PASSED |
| `test_a_mob_with_nothing_to_target_names_none_and_an_action_lists_nothing` | FAILED `… no attribute 'target_choices'` (expected) | PASSED |
| `test_the_bots_fog_roll_goes_on_its_own_mob` | FAILED `assert 'climb' in set()` | PASSED |
| `test_the_bots_putrefy_destroys_the_opponents_strongest_mob` | FAILED `assert BATTLEFIELD == GRAVEYARD` (the golem stands) | PASSED |
| `test_the_bot_keeps_putrefy_when_no_enemy_mob_is_in_play` | FAILED `assert GRAVEYARD == HAND` (Putrefy spent) | PASSED |
| `test_putrefy_destroys_a_chosen_mob` | PASSED (guard) | PASSED |
| `test_putrefy_aimed_at_a_bed_or_an_avatar_is_refused_and_spends_nothing` | FAILED `(True, 'Action resolved', …) == (False, 'Putrefy cannot target Bed', [])` | PASSED |
| `test_a_play_with_no_legal_target_is_refused_with_a_reason` | FAILED `(True, 'Action resolved', …) == (False, 'No legal target for Putrefy', [])` | PASSED |
| `test_fog_roll_grants_only_to_your_own_mob` | FAILED `(True, 'Action resolved', …) == (False, 'Fog Roll cannot target Zombie', [])` | PASSED |
| `test_disfigure_targets_a_mob_as_printed` | FAILED `(True, 'Action resolved', …) == (False, 'Disfigure cannot target Cobblestone Wall', [])` | PASSED |
| `test_a_deal_n_card_may_hit_an_enemy_mob_and_nothing_on_its_own_side` | FAILED `… no attribute 'target_choices'` (expected) | PASSED |
| `test_a_play_that_needs_a_target_and_names_none_is_refused_and_opens_no_prompt` | FAILED `(True, 'Action resolved') == (False, 'Pick a target for TNT Blast')` | PASSED |
| `test_a_target_named_for_a_card_that_takes_none_is_refused` | FAILED `(True, 'Card played', …) == (False, 'Zombie takes no target', [])` | PASSED |
| `test_a_mob_with_no_legal_target_is_played_without_one` | PASSED (guard) | PASSED |
| `test_drag_to_the_dark_cannot_target_a_mob_with_more_than_3_hp_left` | FAILED `(True, 'Action resolved', …) == (False, 'Drag to the Dark cannot target Iron Golem', [])` | PASSED |
| `test_a_play_carries_no_column` | FAILED `(True, 'Action resolved') == (False, 'Pick a target for Disfigure')` | PASSED |
| `test_scout_new_biome_emits_one_explore_event` | FAILED `assert 2 == 1` | PASSED |
| `test_the_client_is_told_each_hand_cards_targets` | FAILED `KeyError: 'targets'` | PASSED |
| `test_a_persons_putrefy_with_a_named_target_destroys_it` | PASSED (guard) | PASSED |
| `test_a_persons_putrefy_at_the_bed_is_refused_with_its_reason_and_logs_nothing` | FAILED `(True, 'Action resolved') == (False, 'Putrefy cannot target Bed')` | PASSED |
| totals | `18 failed, 3 passed in 1.74s` | `21 passed in 1.95s` (`proof1_py_head.txt`) |

Client: the same with `frontend/src/hooks/useMinecraftGame.ts frontend/src/components/game/MCGameBoard.tsx`, running `NODE_PATH=$PWD/node_modules npx vitest run --config <scratch>/vitest.mc5.config.mts src/hooks/useMinecraftGame.test.ts src/components/game/MCGameBoard.test.tsx`; `git status --short` printed nothing after.

| Test | Base (`proof1_client_base.txt`) | Head |
|---|---|---|
| useMinecraftGame › reads mode_state, with empty maps for the keys a state lacks (rewritten) | × `expected {…(3)} to deeply equal {…(4)}` (no `targets`) | ✓ |
| useMinecraftGame › sends a play with its target and no column | × `expected [] to deeply equal [ [ 't' ] ]` | ✓ |
| MCGameBoard targets › lights Putrefy's targets on Play and sends the one clicked | × `"spy" … been called 1 times` (`['c-putrefy']` at once) | ✓ |
| MCGameBoard targets › lights the front card and the avatar for a "deal N" card | × `Unable to find an element with the title: Target Cobblestone Wall` | ✓ |
| MCGameBoard targets › cannot play a card with no legal target | × `draggable="false"` expected, `draggable="true"` received | ✓ |
| MCGameBoard targets › backs out of the target pick on Escape, sending nothing | × `Unable to find an element with the title: Target Zombie` | ✓ |
| MCGameBoard targets › starts the target pick for a targeted card dropped on a column, and sends no column for any card | × `"spy" … been called 1 times`: `["c-putrefy", undefined, 1]` | ✓ |
| totals | `Tests 7 failed \| 26 passed (33)` | `Tests 33 passed (33)` (`proof1_client_head.txt`) |

"leaves no zone lit after a mob is played from the card dialog" passes unchanged at both ends.

### 2. Tests (step 0.1's command at the head)

`PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider -rf tests/test_minecraft_*.py tests/ai/minecraft tests/server/test_mode_loop.py tests/server/test_action_result.py tests/server/test_client_state_snapshots.py tests/server/test_client_state_fixes.py tests/test_tool_paths.py`:

```
FAILED tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]
1 failed, 437 passed in 77.93s (0:01:17)
```

430 base ids − 13 deleted + 21 new = 438. The one failure is the recording, changed on purpose (".state.mode_state.targets: unexpected in actual"; see Recordings).

### 3. Bot play (the 24-game digest, `PYTHONHASHSEED=0 PYTHONPATH=. python3 bot_digest.py <out>`)

| After | Totals | `cmp` |
|---|---|---|
| base (twice) | `24 games, 538 turns, 9280 events` | run1 = run2 = the planner's base |
| step 1 | `24 games, 538 turns, 9280 events` | `digest.step1.jsonl` = base |
| step 2 (twice) | `24 games, 536 turns, 9082 events` | run1 = run2 = `_plan/mc5/digest.proto.run1.jsonl` |
| step 3 | `24 games, 536 turns, 9082 events` | = step 2 |
| step 4 | `24 games, 536 turns, 9082 events` | = step 3 |
| head | `24 games, 536 turns, 9082 events` | = step 2 = prototype |

The known gap (target_choices reads the bot's own mobs' HP for Drag to the Dark and Wardens Warning, drawing more ids than the prototype) changed nothing: the head is byte-identical to the prototype. `python3 first_diff.py digest.base.jsonl digest.head.jsonl`:

```
game 1003: first difference at event 87
   base: ["ZONE_CHANGE", "Putrefy", {"object_id": "#17", "from_zone_type": "HAND", "to_zone_type": "GRAVEYARD", "from_zone": "#20", "to_zone": "#25"}]
   head: ["OBJECT_DESTROYED", "Putrefy", {"object_id": "#13", "reason": "removal"}]
game 1007: first difference at event 252
   base: ["ZONE_CHANGE", "Wardens Warning", {"object_id": "#22", "from_zone_type": "HAND", "to_zone_type": "GRAVEYARD", "from_zone": "#23", "to_zone": "#44"}]
   head: ["OBJECT_DESTROYED", "Wardens Warning", {"object_id": "#33", "reason": "mct_wounded"}]
game 1008: first difference at event 257
   base: ["ZONE_CHANGE", "Wardens Warning", {"object_id": "#38", "from_zone_type": "HAND", "to_zone_type": "GRAVEYARD", "from_zone": "#24", "to_zone": "#32"}]
   head: ["OBJECT_DESTROYED", "Wardens Warning", {"object_id": "#43", "reason": "mct_wounded"}]
game 1011: first difference at event 47
   base: ["MC_MATERIAL_SPEND", "Putrefy", {"player": "#1", "materials": {"wood": 1, "iron": 1}}]
   head: ["PHASE_END", null, {"phase": "minecraft_main", "player": "#1"}]
game 1015: first difference at event 197
   base: ["DAMAGE", "Disfigure", {"target": "#24", "amount": 3, "source": "#35", "is_combat": false}]
   head: ["DAMAGE", "Disfigure", {"target": "#34", "amount": 3, "source": "#35", "is_combat": false}]
game 1020: first difference at event 566
   base: ["ZONE_CHANGE", "Wardens Warning", {"object_id": "#67", "from_zone_type": "HAND", "to_zone_type": "GRAVEYARD", "from_zone": "#23", "to_zone": "#28"}]
   head: ["OBJECT_DESTROYED", "Wardens Warning", {"object_id": "#71", "reason": "mct_wounded"}]
18 of 24 games identical
```

The bot-target probe at the head (`probe_bot_targets.head.txt`): `35 targeted plays`, `0 mob-only plays at a non-mob []`; every Putrefy, Disfigure, Drag to the Dark and Wardens Warning play is `-> enemy mob`.

### 4. The probe (`PYTHONPATH=. python3 probe_targets.py`)

Base (`probe_targets.base.txt`) | Head (`probe_targets.head.txt`):

```
1.  base: (True, 'Action resolved') | bed zone: BATTLEFIELD | Putrefy: GRAVEYARD | zombie: BATTLEFIELD
    head: (False, 'Putrefy cannot target Bed') | bed zone: BATTLEFIELD | Putrefy: HAND | zombie: BATTLEFIELD
2.  base: (True, 'Action resolved') | Putrefy: GRAVEYARD | zombie: BATTLEFIELD
    head: (False, 'Pick a target for Putrefy') | Putrefy: HAND | zombie: BATTLEFIELD
3.  base: (True, 'Action resolved') | materials spent: {'wood': 8, 'iron': 8}
    head: (False, 'No legal target for Putrefy') | materials spent: {}
3b. base: (True, 'Action resolved') | zombie: GRAVEYARD
    head: (True, 'Action resolved') | zombie: GRAVEYARD
4.  base: (True, 'Action resolved') | enemy zombie keywords: ['climb']
    head: (False, 'Fog Roll cannot target Zombie') | enemy zombie keywords: []
5.  base: (True, 'Action resolved') | wall keywords: ['climb']
    head: (False, 'Fog Roll cannot target Cobblestone Wall') | wall keywords: []
6.  base: (True, 'Action resolved') | zombie zone: GRAVEYARD damage: 3
    head: (True, 'Action resolved') | zombie zone: GRAVEYARD damage: 3
7.  base: (True, 'Action resolved') | prompt: Deal 3 damage to which target? | options: [('Cobblestone Wall', 'Mob'), ('D (Avatar)', 'Avatar · 20 life')]
    head: (False, 'Pick a target for Disfigure') | prompt: None | options: None
7b. base: options: [('Cobblestone Wall', 'Mob'), ('D (Avatar)', 'Avatar · 20 life')]
    head: options: None
8.  base: (True, 'Action resolved') | wall damage: 3 | zombie damage: 0
    head: TypeError: play_card() got an unexpected keyword argument 'target_column' | wall damage: 0 | zombie damage: 0
9.  base: (True, 'Action resolved') | golem: BATTLEFIELD | card: GRAVEYARD
    head: (False, 'No legal target for Drag to the Dark') | golem: BATTLEFIELD | card: HAND
10. base: (True, 'Action resolved') | MC_EXPLORE_BIOME in the event log: 2 | biomes: ['Old Growth Forest', 'Hills', 'Cave']
    head: (True, 'Action resolved') | MC_EXPLORE_BIOME in the event log: 1 | biomes: ['Old Growth Forest', 'Hills', 'Cave']
11. base: [('Fog Roll', 'Cobblestone Wall', False)] | own zombie keywords: [] | wall keywords: ['climb']
    head: [('Fog Roll', 'Zombie', True)] | own zombie keywords: ['climb'] | wall keywords: []
```

Line 9's reason is `No legal target` rather than `cannot target Iron Golem` because the golem is the only mob in that position (see the reasons table).

### 5. Searches

- `git grep -n "_grid_option\|_avatar_option\|create_choice_and_resolve" HEAD -- src/cards/minecraft src/engine/minecraft.py 'tests/test_minecraft_*.py'`: no output (exit 1).
- `git grep -n "target_column" HEAD -- src/engine/minecraft.py src/engine/minecraft_turn.py src/server/modes/mc.py`: only `avatar_attack` (`minecraft.py:491-510`), `_resolve_attack_target` (`:864-874`), `auto_blockers` (`:980`), `_column_from_raw` (`:1074-1075`), `declare_attackers` (`:1104-1152`), `resolve_combat` (`:1304-1319`), `execute_action`'s avatar branch (`minecraft_turn.py:223`), `handle_action`'s avatar and attack branches (`modes/mc.py:93`, `:106`).
- `git grep -n "onPlayCard(cardId, undefined, col)\|targetColumn })" HEAD -- frontend/src`: one line, `useMinecraftGame.ts:195: sendMCAction('MC_AVATAR_ACTION', { actionKind: 'attack', targetColumn });`, the avatar attack, which the brief keeps ("sendMCAction keeps targetColumn for the avatar attack"); the pattern matched it at the base too (`:186`), beside the two play lines that are gone (`MCGameBoard.tsx:315`, `useMinecraftGame.ts:170`).
- `git grep -n "optional .target_id." HEAD -- prompts/ultra_ai/minecraft.md`: no output (exit 1).
- `python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py`: `3 passed`.
- Deleted names, searched in `.claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`: `effects.opponent` (an import of `opponent` from `effects`): no output; `_grid_option\|_avatar_option`: no output; `play_card(` with `target_column`: no output; `resolveHandPlay`: only `frontend/src/games/depths.tsx`'s own local function.

### 6. Lint

Step 0.6's command plus `tests/test_minecraft_targets.py` (`ruff.head.txt`):

```
tests/test_minecraft_tcg.py:1577:5: F841 Local variable `events` is assigned to but never used
Found 1 error.
```

The base's F841 (moved from `:1574` by three lines added above it); the F821 at `minecraft_adapter.py:653` is gone (`GameObject` imported with the module's other `src.engine.types` names). No new finding.

### 7. Imports and the client

- `PYTHONPATH=. python3 -c "import src.server.main"`: exit 0.
- From `frontend/` (node_modules linked to hd-bots'): `npx tsc --noEmit`: exit 0 (this checks `SpectatorGameBody.tsx` and `ReplayView.tsx`, whose `onPlayCard={noop}` still fits).
- `npx vitest run --config <scratch>/vitest.mc5.config.mts` over every test file that names Minecraft (`cardArt`, `MCGameBoard`, `useMinecraftGame`, `MCGameView`, `Home`, `ReplayView`, `SCPGameView`, `SpectatorView`, and `RulesSheet`): `Test Files 8 passed (8)`, `Tests 97 passed (97)`; `RulesSheet.test.tsx` `19 passed`.
- `npx tsc && npx vite build --config <scratch>/vite.mc5.config.mts --outDir <scratch>/dist --emptyOutDir`: `✓ built in 2.37s`, exit 0. `hd-bots/frontend/node_modules/.vite` kept its times (`stat` before and after equal).

### 8. suite_diff

Made with the run's remote script for the head's code commit (`after.head`: `6caf24735c3a763773da745a9fc616746f31427b`; this report's commit after it adds only this file), base files from `hd/base5`:

```
SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <worktree> <scratch>/hd/w5/MC-5 after
python3 <scratch>/hd/base5/suite_diff.py base5/base.xml w5/MC-5/after.xml --deleted --direct base5/base_direct.txt w5/MC-5/after_direct.txt
```

The first try ended after three minutes with exit 255 and no output (`remote_suite.after.try1.out`); `ssh -o BatchMode=yes hetzner-gpu true` then answered 0, and the second try, run alone with `bash -x`, completed (`remote_suite.after.out`). pytest's last line on the box: base `249 failed, 16693 passed, 216 skipped, 158 xfailed`; head `250 failed, 16700 passed, 216 skipped, 158 xfailed`. suite_diff (`suite_diff.txt`), exit 1, `17316 base ids, 17324 after, 35 differences`, every one meant:

- `CHANGED tests.server.test_client_state_snapshots::test_client_state_matches_recording[minecraft]: passed -> failure`: the recording, changed on purpose (step 5).
- 13 `MISSING`, each one of the 13 deleted ids (table below), all `was passed`.
- 21 `NEW`, the 21 tests of `tests/test_minecraft_targets.py`, all `passed`.
- No `DIRECT` line: every direct-run file exits as at the base.

No test file was deleted (`--deleted` lists none). The rewritten ids (`test_tnt_blast_on_the_chosen_wall_destroys_it`, `test_phyrexian_glistening_oil_rejects_high_hp_mob`, `test_horror_drag_to_the_dark_only_kills_low_hp`) pass at both ends. The changed id, rerun twice at `hd-bots` (`876b2401`, clean) and twice at the head here (`reruns.txt`): base `1 passed in 7.32s`, `1 passed in 8.03s`; head `1 failed in 7.05s`, `1 failed in 5.24s`. Not flaky. No other id changed.

## Tests added, rewritten and deleted

Added (`tests/test_minecraft_targets.py`, 21): the census; what each rule lists; a mob with nothing to target names none and an action lists nothing; the bot's Fog Roll on its own mob; the bot's Putrefy at the opponent's strongest mob; the bot keeps Putrefy with no enemy mob; Putrefy destroys a chosen mob (guard); Putrefy at a Bed or an avatar refused, nothing spent; no legal target refused; Fog Roll only on your own mob; Disfigure targets a mob as printed; a "deal N" card hits an enemy mob and nothing on its own side; a needed target missing is refused and opens no prompt; a target for a card that takes none refused; a mob with no legal target played without one (guard); Drag to the Dark refuses a mob with more than 3 HP left; a play carries no column; Scout New Biome emits one event; the client is told each hand card's targets; a person's Putrefy with a named target (guard); a person's Putrefy at the Bed refused, no log line. Client (6): `useMinecraftGame › sends a play with its target and no column`; `MCGameBoard targets ›` five tests above.

Rewritten under their ids (each passes at both ends, base test on base code and head test on head code):

- `tests/test_minecraft_effects.py::test_tnt_blast_on_the_chosen_wall_destroys_it`: names the Wall with the play (through `execute_action`) instead of answering a prompt; also checks no prompt is pending. The module docstring now says what is true.
- `tests/test_minecraft_tcg.py::test_phyrexian_glistening_oil_rejects_high_hp_mob`: was `assert ok` on a wasted play; now `(False, "No legal target for Glistening Oil")`, the golem still the owner's, Glistening Oil in hand, redstone unchanged. (Its comment said "HP 6"; Iron Golem has 4.)
- `tests/test_minecraft_tcg.py::test_horror_drag_to_the_dark_only_kills_low_hp`: the second half, `(False, "No legal target for Drag to the Dark")`, the golem on the battlefield, the card in hand, materials unchanged.
- `frontend/src/hooks/useMinecraftGame.test.ts` › reads mode_state…: expects `targets: {}` beside `avatar: {}`.

Deleted (13), each with what covers it now:

| Deleted id | Why | Covered by |
|---|---|---|
| `tests/test_minecraft_effects.py::test_human_is_asked_and_the_wall_waits_for_the_answer[TNT Blast-4]`, `[Disfigure-3]`, `[Voltage Surge-2]`, `[Wither Skull-3]` | The prompt is deleted | `test_a_play_that_needs_a_target_and_names_none_is_refused_and_opens_no_prompt`; `test_a_deal_n_card_may_hit_an_enemy_mob_and_nothing_on_its_own_side` (a "deal N" card hits the named target) |
| `…::test_human_hits_the_avatar_at_once_when_the_grid_is_empty[Disfigure-3]`, `[Breeze Charge-2]` | A play with no target no longer hits the avatar; Disfigure no longer reaches it | the refusal test above; `test_what_each_rule_lists_and_in_what_order` (the avatar is listed last for "a target"); `test_disfigure_targets_a_mob_as_printed`; the board's "deal N" test (a click on the avatar) |
| `…::test_bot_seat_hits_the_first_frontmost_card[TNT Blast-4]`, `[Disfigure-3]`, `[Voltage Surge-2]`, `[Wither Skull-3]`, `[Breeze Charge-2]` | A seat that names no target is refused; the bot names its target | `test_the_bots_fog_roll_goes_on_its_own_mob`, `test_the_bots_putrefy_destroys_the_opponents_strongest_mob`, `test_the_bot_keeps_putrefy_when_no_enemy_mob_is_in_play`; proof 3 (an enemy-target card keeps `_preferred_target`) |
| `…::test_the_prompt_reaches_only_the_human_client` | No prompt is made | the refusal test above; `test_the_client_is_told_each_hand_cards_targets` (only the person's view holds the person's cards) |
| `tests/test_minecraft_tricky_trials.py::test_mct_damage_target_emits_pending_choice_when_target_id_omitted` (with its section comment) | The prompt is deleted | the refusal test above |

`test_mct_damage_target_short_circuits_when_no_opponent` and `test_mct_damage_target_uses_preresolved_target_id_without_choice` pass unchanged (a hook with no target returns `[]`; one with a target hits it).

## Recordings

`python3 -m tests.server.snapshot_recorder minecraft --out <scratch>/minecraft.head.json`, diffed with `minecraft.base.json` path by path: 134 differences, all `/snapshots[]/state/mode_state/targets`, added, and `{}` in every one. The game itself is identical. Cause: step 5 sends `mode_state.targets`; the builder deck holds no targeted card, and the bot's view never holds TNT Blast at a recorded point (its hands hold Pillager Patrol, Crossbow, Skeleton Archer, Creeper, Spider, Creeper Ambush, Steve's Helper, Strip Mine), so every map is empty. `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]` is changed on purpose (here: `.state.mode_state.targets: unexpected in actual`). Not re-recorded; the wave's integration re-records on the merged head.

## Puzzle positions

`_candidates` now offers one play with no target for a card whose `target_choices` is None, else one play per listed target (a player id as its seat ref). No `expect` or `avoid` moved and `puzzles.yaml` is unchanged; `tests/ai/minecraft` passes whole. Every position's whole legal list at base and head (`puzzle_legal_all.base.txt`, `.head.txt`): three lists shrank, each by an untargeted action that the base listed once more per permanent and avatar as a target the play ignored:

| Position | Base | Head | Gone |
|---|---|---|---|
| `minecraft-build-on-the-day-discount` | 15 | 9 | Strip Mine at each of 6 targets |
| `minecraft-stop-drawing-near-deck-out` | 35 | 20 | Compulsive Research at each of 15 targets |
| `minecraft-no-sweeper-into-own-board` | 81 | 71 | Sickening Dreams at each of 10 targets |

The four positions with a targeted card in hand (`play-a-card-on-turn-two`, `answer-the-infect-flyer`, `no-weak-swing-at-a-guarded-bed`, `stop-drawing-near-deck-out`) list no legal play of it at either end (`puzzle_legal.*.txt`).

## Not done

Nothing the brief asks is left undone. Two choices worth naming: the recording is not re-recorded (the brief says not to; the wave's integration does), and the two tcg rewrites assert `No legal target for …` rather than `… cannot target Iron Golem`, because in those positions the Iron Golem is the only mob and the brief's order of checks answers the empty list first.

## Breaks for other units

- (MC-7) Yawgmoth's Will replays a card without its target, so its rule lists only actions that take none; the board does not draw a graveyard target (no person can hold Reanimate or Yawgmoth's Will in a match: starter decks only).
- (MC-7) Hex Parasite destroys where its text says "deal 2" (`phyrexia.py`, `_destroy_mob`).
- (MC-8) Ominous Bottle asks for its target even with its trial off; Wardens Warning's "wounded" is in its text and not in its rule; thirteen cards of the "enemy target" rule print "Deal N." (seven: Redstone Spark, Copper Oxidation, Chain Reaction, Sonic Boom, Lava Bucket, Ender Pearl Toss, Dragon Breath) or a placeholder (six: "Trial payoff." ×3, "Echo payoff." ×2, "Raid pressure."), and Ominous Bottle "Trial: deal 2.", where MC-8 renders "Deal N to a target."
- (MC-9) `mode_state.targets` is the precursor of the legal-action list; a play's legal targets are `mc.target_choices`, and `target_refusal` is the reason a disabled play carries. The puzzle loader's `_candidates` already lists one play per target.
- (MC-15) A "deal N to a target" card now reaches the opponent's mobs, which makes the cheap burn removal too (Sonic Boom, Raid the Bed, Lava Bucket, Dragon Breath); retune against the new bot.
- (MC-12) `scripts/play/mc_wet_test.py` passes its pilot's target as given: a pilot that names a target for a card that takes none, or none for one that needs one, is now refused with the engine's reason.
- (no owner named) `prompts/ultra_ai/minecraft.md`'s "Pending choice flow" section: no Minecraft card opens a choice after this unit; this unit changed only the `MC_PLAY_CARD` row.
- (no owner named) Stale words in test files this unit does not own or may touch only for named tests: `tests/test_minecraft_interceptors.py:95-102` describes Disfigure, Voltage Surge, Wither Skull and TNT Blast as damaging "frontmost or avatar"; `tests/test_minecraft_tricky_trials.py::test_mct_damage_target_uses_preresolved_target_id_without_choice`'s docstring says `play_card` resolves a target from `target_column`.
