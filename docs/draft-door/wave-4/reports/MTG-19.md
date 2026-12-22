# MTG-19 report: engine rules outside the cast path

Branch `hd-w4/MTG-19`, base `360f486bf` (its `src/` and `tests/` equal `aeefe21f6`, where the brief's line numbers were read). Scratch files named below are in the unit's scratch folder `hd/w4/MTG-19/` (outside the repository); the tools that made them are in its `tools/` folder.

## What a player or a caller sees now

- **One summoning-sickness rule (CR 302.6).** A creature attacks or pays {T} only if its controller has controlled it since that player's most recent turn began. Llanowar Elves that entered on A's turn give A no mana on B's turn, and do on A's next turn. A creature A stole this turn cannot attack or tap, on A's turn or on B's, and can from A's next turn. `mana.summoning_sick` answers it for attacks, mana abilities, auto-pay and `activated.can_pay_activation`, which no longer reads the flag itself.
- **Indestructible survives a destroy (CR 702.12b).** In a Magic game, `DESTROY` and `OBJECT_DESTROYED` leave an indestructible permanent on the battlefield, and nothing hears it die: no dies trigger, no `creatures_died_this_turn`. Sapling Nursery's indestructible Treefolk survives Shoot the Sheriff.
- **A defender is asked to block an attack on its planeswalker (CR 506.2, 509.1a).** A block saves the planeswalker's loyalty.
- **Auto-pay's costs are events.** In a Magic game, `ManaSystem.pay_cost` taps each source with a `TAP` that carries `for_mana: True`. It taps each permanent a source's cost taps with a plain `TAP`, and pays each source's life with a `LIFE_CHANGE`. Each event goes through the game's pipeline, so triggers hear it. Starting Town costs 1 life, not 2. "Tap an untapped creature you control" reads current types, so a land animated this turn counts.
- **Damage that can't be prevented is dealt.** A `DAMAGE` event that carries `cant_be_prevented: True` runs no PREVENT interceptor.
- **"Exile this enchantment" is a cost** (also "Exile this artifact", "creature", "land" and "permanent").
- **Damage to a player is life lost this turn** (Magic): `life_lost_this_turn` counts it.
- **"Discard a card" makes its player choose** (Magic): a card-less `DISCARD` asks the player, or the `chosen_by` player, through a `discard` choice. A bot seat answers at once.

## Commits

| Commit | Step |
|---|---|
| `6a3e7f74e` | 1: one summoning-sickness rule |
| `d6922195d` | 2: indestructible survives every destroy |
| `9ef0878ce` | 2 (test): Shoot the Sheriff cast by answering its target choice |
| `110e1fff2` | 3: blocks against an attack on a planeswalker |
| `cdbcd86e0` | 4: auto-pay's taps and life are events; cost taps read current types |
| `526951cc8` | 4 (test): auto-pay inside an event being processed |
| `d27970a3d` | 5: damage that can't be prevented |
| `37e76a3fe` | 6: "Exile this <type>" is a self-exile cost |
| `57fc02b0e` | 7: damage to a player is life lost this turn |
| `e607abd34` | 8: a card-less Magic DISCARD asks who discards |
| `bcd201947` | 1 (docstring wording) |

The report commit follows these.

## Files changed (base to `bcd201947`)

| File | + | − |
|---|---|---|
| `src/engine/activated.py` | 8 | 13 |
| `src/engine/combat.py` | 12 | 2 |
| `src/engine/mana.py` | 131 | 37 |
| `src/engine/pipeline/core.py` | 35 | 1 |
| `src/engine/pipeline/handlers/control.py` | 4 | 1 |
| `src/engine/pipeline/handlers/draw.py` | 128 | 1 |
| `src/engine/turn_state.py` | 18 | 4 |
| `tests/test_mtg_engine_rules_w4.py` (new) | 617 | 0 |
| `docs/draft-door/wave-4/reports/MTG-19.md` (new) | this file | |

`pipeline/handlers/zone.py` is not changed: step 2 is built in the PREVENT phase (see "Scope").

## Scope: what differs from the brief, and why

1. **Indestructible is in `core.py`'s PREVENT phase, not in `_handle_object_destroyed`.** A handler that only declines to move the object still lets the event resolve. REACT then runs, so a "whenever a creature dies" listener that checks only the event type fires. So does `turn_state`'s `creatures_died_this_turn`, which counts every resolved `OBJECT_DESTROYED` of a creature. The brief asks that "a death trigger does not fire", which only stopping the event delivers. `EventPipeline._indestructible_survives` refuses the event before any PREVENT interceptor runs (a regeneration shield included, which CR 701.16 does not use on an indestructible permanent). The event is logged with status `PREVENTED`. Both pieces are in the PREVENT phase, which this unit owns: a method and a class constant beside `_run_prevent_phase`, plus its call. The game-mode guard comes first, so no other mode makes an extra query.
2. **`lethal_damage` still moves an indestructible creature.** It is destruction (CR 704.5g), but reading it so makes `Game.check_state_based_actions` (`game.py`, HS-6's this wave, left as it is by PLAN §7) never return in a Magic game. Its loop repeats until a pass emits nothing, and `emit` returns the refused event. `tools/lethal_loop_probe.py`:
   ```
   as built (lethal_damage moves it): returned 2 event(s), zone GRAVEYARD
   lethal_damage read as destruction: no return within 5 s (211459 events logged), zone BATTLEFIELD
   ```
   The priority loop's check, which Magic games run, never sends `lethal_damage` for an indestructible creature (MTG-5), so play does not change. When `game.py`'s check skips indestructible, delete `"lethal_damage"` from `_NOT_DESTRUCTION` (filed below).
3. **One `LIFE_CHANGE` per source that pays life**, not one for the whole payment, so each event's `source` is the source whose cost it pays, as the brief asks for every event. With one life-paying source (every test, and Starting Town) that is one event.
4. **The step-5 "prevention helper a real card uses".** `interceptor_helpers.py:3911` and `:4071` are `make_cant_attack` and `make_cant_block`. They are PREVENT interceptors on `ATTACK_DECLARED` and `BLOCK_DECLARED`, which no `DAMAGE` event reaches. The test instead uses Anti-Venom, Horrifying Healer's own damage prevention (`spider_man.py:1517`), which turns the damage into +1/+1 counters.
5. **The tally (step 7) widens the existing interceptor's filter** rather than registering a second one. One more registration in `register_turn_state_tracker` would draw one more id in every game's setup (PLAN §5, the id row).

## The sickness rule as built (step 1)

`summoning_sick(obj, state)` keeps its name and signature. For a creature (`is_creature`) without haste:

- No turn begun (`turn_start_timestamp` is 0): sick if and only if `entered_zone_at == state.timestamp` and the flag is set.
- Otherwise: let `since` be the later of `entered_zone_at` and `obj.state._controlled_since` (when set). The creature is sick if `since >= turn_start_timestamp`, or if its controller is not the active player and the flag is set.
- The active player is `state.active_player`, or the game's turn manager's when the state has none. MTG-8's and MTG-5's probes set only the turn manager's.

`_handle_gain_control` sets `obj.state._controlled_since = state.next_timestamp()` beside the flag. `can_pay_activation` calls `summoning_sick` for an ability that requires {T}.

The case table, from a run at the head (`tools/case_table.py`, `case_table.head.txt`), with turns begun as `TurnManager.run_turn` begins them:

| Case | Expected (CR 302.6) | `summoning_sick` | engine |
|---|---|---|---|
| Llanowar Elves entered on A's turn; now B's turn | sick | True | offered to A `[]` |
| the same Elves on A's next turn | not sick | False | offered to A `['mana:0']` |
| A's creature that entered on B's turn (flash), on B's turn | sick | True | offered to A `[]` |
| A gained control of B's creature on A's turn | sick | True | can attack False, offered to A `[]` |
| an established creature on its controller's opponent's turn | not sick | False | offered to A `['mana:0']` |
| MTG-8's hand-stamped probe (flag True, entered before the stamp, controller active) | not sick | False | offered to A `['mana:0']` |
| no turn begun, flag cleared by hand | not sick | False | |
| no turn begun, entered at `state.timestamp`, flag set | sick | True | |

No existing test flipped. The 13 harness tests MTG-5 counted clear the flag with no turn begun, which the first branch keeps "established". The three files outside the neighbours list (`test_activate_exhaust_trigger.py`, `test_phase5b_activated_targets.py`, `test_ward.py`) pass with the new file: `40 passed`.

## The destroy reasons (step 2)

`tools/destroy_reasons.py` lists every `Event(type=OBJECT_DESTROYED or DESTROY)` built in `src/engine` and the real-set files with its helpers (`destroy_reasons.txt`). Only a Magic game reads the rule, so the other games' reasons never reach it.

| Reason | Where (Magic) | Destruction? |
|---|---|---|
| none (69 `OBJECT_DESTROYED`, 34 `DESTROY` sites) | card effects; `Game.destroy`; the stack's text resolver | yes: refused |
| `destroy` | `game.py:648`, the `DESTROY` to `OBJECT_DESTROYED` transform | yes: refused |
| `lethal_damage` | `priority.py:4726` (already skips indestructible), `game.py:458` | yes by CR, but still moves (Scope 2) |
| `zero_toughness` | `priority.py:4714`, `game.py:450` | no (CR 704.5f): moves |
| `zero_loyalty` | `turn.py:818`, `planeswalker.py:467` | no (CR 704.5i): moves |
| `legend_rule` | `turn.py:906` | no (CR 704.5j): moves |
| `sacrifice` | `outlaws_thunder_junction.py:5328` (a sacrifice sent as `OBJECT_DESTROYED`) | no (CR 701.17): moves |

The other games' reasons (`combat_damage`, `finance_liquidated`, `chassis_destroyed`, `death_cascade`, `mine_consumed`, `vessel_sunk`, `depths_sunk`, `sunk`, `hfpm_host_died`, `weapon_replaced`, `weapon_broke`, `siege`, `minecraft_damage`) never reach the rule.

## The auto-pay events as built (step 4)

`pay_cost` keeps its signature and its `bool`. When the plan taps sources, `_tap_and_pay_life(player_id, plan)` runs. It marks every permanent it will tap as tapped first, as the hand path does (`priority.py:2617-2621`). Then, when `state._pipeline` is set (`game.py:97`) and `state.game_mode == "mtg"`, it emits in this order:

| Event | Payload | `source` | `controller` |
|---|---|---|---|
| `TAP`, per tapped source | `{'object_id': source, 'for_mana': True}` | the source | the payer |
| `TAP`, per permanent that source's cost taps | `{'object_id': permanent}` | the source whose cost it pays | the payer |
| `LIFE_CHANGE`, per source that pays life | `{'player': payer, 'amount': -life}` | that source | the payer |

The `LIFE_CHANGE` handler lowers the life, and nothing lowers it twice. With no pipeline (a bare `ManaSystem`), or in another game, the state is changed directly, as before. `_Payment` now keeps each source's cost apart (`beyond: list[_SourceCost]`). `life` and `cost_taps` remain as read-only properties, so MTG-17's `bot_games.py` spy still reads them. `_tap_candidates` reads `queries.get_types`.

Nested emission works. `EventPipeline.emit` processes its own queue and returns, and two tests show each of auto-pay's events logged once:

- `test_a_cost_auto_paid_while_a_spell_resolves_logs_each_event_once`: the payment comes from a spell's `resolve` during the priority loop.
- `test_a_cost_auto_paid_inside_an_event_being_processed_logs_each_event_once`: a REACT listener pays while the pipeline processes a `COIN_FLIP`. The log reads `COIN_FLIP, TAP, LIFE_CHANGE`, and life goes 20 to 19.

MTG-17's `bot_games.py` (`bot_games.step4.txt`, with `bot_games.base.txt` at the base):

```
base and step 4 alike:
simic_ouroboroid_netdeck (P1) vs mono_red_netdeck (P2) seed 1: win P2 turns=12 ... raises=0
simic_ouroboroid_netdeck (P1) vs mono_red_netdeck (P2) seed 2: win P2 turns=16 ... raises=0
   auto-pay never tapped Gene Pollinator (both seeds, both commits)
```

At this base neither game auto-pays a Gene Pollinator, unlike MTG-17's run at its own head. The regression test covers the payment.

## The DISCARD census (step 0.5) and the handler (step 8)

`tools/discard_census.py` (`discard_census.base.txt`) walks the 15 real-set files' syntax trees for `Event(type=EventType.DISCARD, payload={...})` with no `object_id`. It finds **42 payloads**. The brief's "about 80" was a grep by hand, which also counted lines near a DISCARD that are not its payload.

| Keys | Payloads |
|---|---|
| `player`, `amount` | 32 |
| `player`, `count` | 5 |
| `player`, `amount`, `chosen_by`, `nonland_only` | 1 (Ego Drain) |
| `player`, `amount`, `chosen_by`, `nonland_permanent` | 1 (Auntie's Sentence) |
| `player`, `amount`, `chosen_by`, `card_filter` | 1 (Poison the Waters, `'artifact_or_creature'`) |
| `player`, `amount`, `optional` | 1 (Flaring Cinder) |
| `player`, `amount`, `discard_to_exile` | 1 (Ego Drain) |

**Served cards among them: none.** Every served card whose text says "discard" either builds its own discard or names the card. The engine builds three more card-less payloads. `stack.py:1180` and `:1206` are the text resolver's "each opponent / target player discards N", which no served card reaches. `turn.py:425` is the cleanup step's hand-size discard (`count`, `reason`), which is built and never emitted (filed below).

**Keys read:** `player`, `amount` or `count`, `chosen_by`, `random`, `nonland`, `nonland_only`, `nonland_permanent`, `card_filter` (a function of `(card, state)`, or type words joined by `_or_`), `optional`. **Unread:** `discard_to_exile` (Ego Drain, unserved: it now discards a card of its controller's choice to the graveyard, where the card says exile) and `reason` (the unemitted cleanup payload).

**The handler.** In a Magic game, `_handle_discard` hands a payload with `player` and no `object_id` to `_discard_chosen`. Every other game's discards take the old path.

- When the hand holds no more eligible cards than asked and the discard is not optional, they all go without a question.
- With `random`, the picks come from `_get_rng(state).sample`.
- Otherwise `create_choice_and_resolve` makes a `discard` choice. Its options are `{'id': card id, 'label': name}`, and min = max = n (min 0 when optional). It goes to `chosen_by` or the player, and its handler returns one `DISCARD {'player', 'object_id'}` per pick. `_handle_discard` returns the bot's events, which the pipeline processes. A person's answer goes through `Game.submit_choice`.

**The bot's pick rule** (`_bot_discard_picks`, one function):

- From its own hand: a land first while it has four or more lands on the battlefield, then the highest mana value.
- From an opponent's hand (`chosen_by`): the highest mana value first, lands last.
- Ties keep the hand's order.

**Served cards whose behaviour changed:** none. In the eight proof-4 games no card-less `DISCARD` was emitted (`cardless_DISCARD_events=0`, `discard_choices=0`).

## Proofs

### 1. Each regression test fails at the base and passes at the head

`tools/basecheck.sh` reverses only that step's source files (`git diff 360f486bf..HEAD -- <files> | git apply -R`), runs the step's tests, restores with `git checkout -- <files>`, checks the tree is clean and runs them again. Each run printed `restored, tree clean`. Files are `stepN.base.txt` and `stepN.head.txt`.

| Step | Reversed | Base | Head | Failing assertion at the base |
|---|---|---|---|---|
| 1 | `mana.py`, `activated.py`, `control.py` | 3 failed | 3 passed | Elves `['mana:0'] == []`; stolen creature `_can_attack` `True is False`; MTG-8 probe `[] == ['activated:0']` |
| 2 | `core.py` | 3 failed, 1 passed | 4 passed | `GRAVEYARD == BATTLEFIELD` for `DESTROY`, `OBJECT_DESTROYED` and Sapling's Treefolk; the zero-toughness test is a guard |
| 3 | `combat.py` | 1 failed | 1 passed | asked `[] == [(B, [attacker], [wall])]` |
| 4 | `mana.py` | 6 failed | 6 passed | TAP lists `[] == [...]` (Pollinator, Starting Town, the creature listener, both nested tests); the animated land: `assert False` (`pay_cost`) |
| 5 | `core.py` | 2 failed | 2 passed | damage `0 == 2`; Anti-Venom damage `0 == 3` |
| 6 | `activated.py` | 1 failed, 1 passed | 2 passed | ability not offered (`expected 1, got 0`); Sapling Nursery's own self-exile passes at both |
| 7 | `turn_state.py` | 1 failed, 2 passed | 3 passed | `life_lost_this_turn` `0 == 5`; the prevented-damage and LIFE_CHANGE tests are guards |
| 8 | `draw.py` | 5 failed | 5 passed | no pending choice (`'NoneType' ... 'choice_type'`); cards stay `HAND`; random `expected 1, got 0`; `chosen_by` `'NoneType' ... 'player'` |

The guard tests say so in their docstrings.

### 2. The probes at the head (`probes.head.txt`)

```
== breaks_probe2
1a Llanowar Elves entered on A's turn; on B's turn A is offered: [] (CR 302.6: none)
1b A gained control of B's Bear this turn: can attack: False (CR 302.6: False)
2 attack on B's planeswalker: B asked to block: [('f9e4ec86', ['1997ef54'])] | loyalty 4 -> 2
== destroy_indestructible
DESTROY on an indestructible 2/2: zone BATTLEFIELD
OBJECT_DESTROYED on an indestructible 2/2: zone BATTLEFIELD
== sick_rules_probe
A: entered on A's turn, now B's turn | flag True | offered to A: [] (CR 302.6: none)
B: A gained control this turn | controller A True | flag True | offered to A: [] (CR 302.6: none)
C: hand-stamped probe | flag True | offered to A: ['activated:0']
== pw_block_probe (breaks_probe2 case 2 with names, declining and blocking)
2 attack on B's planeswalker, B declines: B asked (attacker, attacking): [('B', [('Attacker', 'Ral, Crackling Wit')])] | loyalty 4 -> 2
2 attack on B's planeswalker, B blocks with Wall: B asked (attacker, attacking): [('B', [('Attacker', 'Ral, Crackling Wit')])] | loyalty 4 -> 4
== step0_probe
1 Gene Pollinator auto-paid for a blue spell: tapped True True | spell zone STACK | TAP events: [('Gene Pollinator', True), ('Leonin Skyhunter', None)]
2 DAMAGE with cant_be_prevented under a prevent-all-damage shield: damage marked 1
3 parse_activation_cost('{1}{G}, Exile this enchantment') exile_self: True | 'Exile this card': True
4 3 damage to B: life 17 | life_lost_this_turn(B): 3
5 DISCARD {player, amount 1} with three cards in hand: hand 3 | pending choice: discard
```

At the base (`probes.base.txt`, `step0_probe.base.txt`): 1a `['mana:0']`, 1b `True`, case 2 `asked: []` and `4 -> 2`, both destroys `GRAVEYARD`, A, B and C `[]`. Step 0.4 printed `TAP events: []`, `damage marked 0`, `exile_self: False`, `life_lost_this_turn(B): 0`, and `pending choice: None`. In `breaks_probe2.py` case 2, B declines to block, so loyalty 4 → 2 is right. The blocking variant shows 4 → 4.

### 3. The case table

Above, under "The sickness rule as built".

### 4. No served game breaks (`tools/proof4_games.py`, `proof4.head.txt`)

Two medium `AIEngine` seats each, wired as `tests/ai/core/conftest.py:73-102` wires them; an AI seat's pending choice is answered by its engine as MTG-17's `bot_games.py` does. Games run through `TurnManager.run_turn`, with a 30-turn cap, `PYTHONHASHSEED=0`, and `random` and `rng_seed` set to the seed.

```
Mono-Green Landfall (P1) vs Mono-Red Aggro (P2) seed 1: win P1 turns=17 raises=0 TAP_for_mana=52 (creatures 11) discard_choices=0 cardless_DISCARD_events=0 indestructible_destroys_refused=0
Mono-Green Landfall (P1) vs Mono-Red Aggro (P2) seed 2: win P1 turns=13 raises=0 TAP_for_mana=50 (creatures 6) discard_choices=0 cardless_DISCARD_events=0 indestructible_destroys_refused=0
Golgari Midrange (P1) vs Mono-Red Aggro (P2) seed 1: win P1 turns=15 raises=0 TAP_for_mana=43 (creatures 1) discard_choices=0 cardless_DISCARD_events=0 indestructible_destroys_refused=0
Golgari Midrange (P1) vs Mono-Red Aggro (P2) seed 2: win P1 turns=13 raises=0 TAP_for_mana=32 (creatures 2) discard_choices=0 cardless_DISCARD_events=0 indestructible_destroys_refused=0
Simic Ouroboroid (P1) vs Mono-Red Aggro (P2) seed 1: win P2 turns=16 raises=0 TAP_for_mana=40 (creatures 1) discard_choices=0 cardless_DISCARD_events=0 indestructible_destroys_refused=0
Simic Ouroboroid (P1) vs Mono-Red Aggro (P2) seed 2: win P2 turns=16 raises=0 TAP_for_mana=47 (creatures 4) discard_choices=0 cardless_DISCARD_events=0 indestructible_destroys_refused=0
Azorius Control (P1) vs Mono-Green Landfall (P2) seed 1: win P2 turns=16 raises=0 TAP_for_mana=39 (creatures 8) discard_choices=0 cardless_DISCARD_events=0 indestructible_destroys_refused=0
Azorius Control (P1) vs Mono-Green Landfall (P2) seed 2: win P2 turns=12 raises=0 TAP_for_mana=26 (creatures 3) discard_choices=0 cardless_DISCARD_events=0 indestructible_destroys_refused=0
```

Every `TAP` with `for_mana` is auto-pay's, since the hand path adds none until MTG-6b. "Creatures" counts those of a creature (Llanowar Elves and the like), the taps Badgermole Cub will hear. No destroy reached an indestructible permanent in these eight games.

### 5. The neighbours list (`neighbours.base.txt`, `neighbours.head.txt`)

The brief's step-0 command at the base: `954 passed, 2 xfailed`. At the head, with `tests/test_mtg_engine_rules_w4.py` added: `979 passed, 2 xfailed` (954 + 25 new). No test changed outcome. That includes `tests/ai/mtg` (no puzzle position moved) and the ten recordings.

### 6. The server imports

`python3 -c "import src.server.main"` exits 0.

### 7. `ci_quick.sh`

`scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 --plan mtg`:

```
==> Shared code changed since 360f486bf9d7b959676b83b138be66c6ae843623 (src/engine/combat.py) — escalating from 'mtg' to 'full'.
domain: full
pytest: -q
frontend: skip
```

It escalates to the full suite, which exits 1 while the base's failures stand. The full run was made once, on the suite box (proof 8), and is shown green by suite_diff, as PLAN §4.2 says.

### 8. suite_diff

The whole suite ran once at `bcd201947` (`after.head`) on the suite box with the run's `remote_suite.sh`. The base files are the coordinator's from `360f486bf`. Then:

```
SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <worktree> <scratch>/hd/w4/MTG-19 after
python3 <scratch>/hd/base4/suite_diff.py <scratch>/hd/base4/base.xml <scratch>/hd/w4/MTG-19/after.xml \
    --direct <scratch>/hd/base4/base_direct.txt <scratch>/hd/w4/MTG-19/after_direct.txt
```

pytest's last line at the base is `253 failed, 15612 passed, 216 skipped, 162 xfailed`; at the head it is `253 failed, 15637 passed, 216 skipped, 162 xfailed`. suite_diff (`suite_diff.out`) ends `16243 base ids, 16268 after, 25 differences`. All 25 are the new ids of `tests/test_mtg_engine_rules_w4.py`, each `NEW ...: passed`. It exits 1 only because new ids count as differences. No id present at the base changed outcome. The 17 direct-run files exit as at the base (`after_direct.txt` equals `base_direct.txt`). The new ids do not exist at the base. At the head they ran twice more on this machine: `25 passed` both times (`rerun.head.1.txt`, `rerun.head.2.txt`). No test is flaky.

## Tests added, deleted, changed

- **Added** (`tests/test_mtg_engine_rules_w4.py`, 25 ids, all passing at the head):
  - Step 1: `test_llanowar_elves_that_entered_on_its_controllers_turn_make_no_mana_until_their_next_turn`, `test_a_creature_whose_control_was_gained_this_turn_attacks_and_taps_only_from_its_new_controllers_next_turn`, `test_mtg8_hand_stamped_probe_is_offered_its_tap_ability`.
  - Step 2: `test_an_indestructible_creature_survives_a_destroy_event_and_nothing_hears_it_die[DESTROY]` and `[OBJECT_DESTROYED]`, `test_an_indestructible_creature_with_zero_toughness_still_dies` (guard), `test_sapling_nurserys_indestructible_treefolk_survives_shoot_the_sheriff`.
  - Step 3: `test_an_attack_on_a_planeswalker_asks_its_controller_to_block_and_the_block_saves_its_loyalty`.
  - Step 4: `test_gene_pollinator_auto_paid_for_a_blue_spell_taps_by_events`, `test_starting_town_auto_paid_for_green_pays_one_life_by_one_event`, `test_a_creature_tapped_for_mana_by_auto_pay_is_heard_and_a_land_is_not`, `test_a_land_animated_this_turn_pays_a_tap_an_untapped_creature_cost`, `test_a_cost_auto_paid_while_a_spell_resolves_logs_each_event_once`, `test_a_cost_auto_paid_inside_an_event_being_processed_logs_each_event_once`.
  - Step 5: `test_a_prevent_all_damage_shield_stops_damage_but_not_damage_that_cant_be_prevented`, `test_anti_venoms_prevention_is_skipped_by_damage_that_cant_be_prevented`.
  - Step 6: `test_an_exile_this_enchantment_ability_is_offered_and_paying_it_exiles_the_enchantment`.
  - Step 7: `test_damage_to_a_player_counts_as_life_lost_this_turn`, `test_prevented_damage_to_a_player_is_no_life_lost` (guard), `test_a_life_change_still_counts_as_life_lost` (guard).
  - Step 8: `test_a_person_told_to_discard_a_card_chooses_it`, `test_a_bot_told_to_discard_a_card_discards_one_at_once`, `test_two_cards_told_to_discard_two_go_without_asking`, `test_a_random_discard_follows_the_games_seed_not_the_global_random`, `test_a_discard_chosen_by_another_player_asks_that_player`.
- **Deleted:** none.
- **Changed in outcome:** none. The neighbours list matches on this machine (954 → 979, the 25 new), and suite_diff on the suite box shows no id present at the base with another outcome.

## The recordings

- **Magic.** Recorded after steps 2, 3, 4 and 8 (`mtg.step2.json`, `mtg.step3.json`, `mtg.step4.json`, `mtg.head.json`) and compared with step 0's (`mtg.base.json`) with MTG-5's `rec_diff.py`, every snapshot and every path. Each comparison reads `snapshots 160 -> 160`, `differing snapshots: 0`. Step 1 ran the recording test in the neighbours list, which passed. The recorded game never steals a creature, taps a creature on its opponent's turn, destroys an indestructible permanent or makes a card-less discard. Its auto-paid taps now emit events, but nothing the client shows reads them. Nothing was re-recorded, and `test_client_state_matches_recording[mtg]` is **not** changed.
- **All ten**, on this machine, at the base (all source reversed, `snapshots.base.txt`) and at the head (`snapshots.head.txt`): all ten `test_client_state_matches_recording[<mode>]` pass at both.
- `tests/test_build_yard.py` reads the YARD build scripts, none of which this unit touched, so it was not run.

## Not done

- **Step 2 in `_handle_object_destroyed`.** Built in the PREVENT phase instead, for the reason in "Scope" 1. `zone.py` is unchanged.
- **`lethal_damage` read as destruction.** Left moving, for the reason in "Scope" 2, until `Game.check_state_based_actions` reads indestructible.
- **The `interceptor_helpers.py:3911`/`:4071` prevention test.** Those helpers stop attacks and blocks, not damage. Anti-Venom's damage prevention is tested instead.
- Everything else the brief asked was done.

## Breaks for others

- **The wave's integration (`tests/test_mtg_deck_census.py`, MTG-6b's file):** delete the census entries of Badgermole Cub and Sunspine Lynx once MTG-18's card halves are merged.
- **The wave's integration, on the merged head:** check end to end that an auto-paid Llanowar Elves with a Badgermole Cub in play adds the extra {G}, and that damage dealt while Sunspine Lynx is on the battlefield gets past a prevention effect (for example Anti-Venom's).
- **MTG-20 (W5):** Hired Claw can read `life_lost_this_turn`, and Sapling Nursery can register its printed "{1}{G}, Exile this enchantment". Both card files keep their own workarounds today.
- **MTG-6b (`priority.py`):** the hand path's tap of a mana source should carry `for_mana: True` (the contract). Auto-pay's does.
- **HS-6, or the next owner of `game.py`:** `Game.check_state_based_actions` (`game.py:454`) destroys an indestructible creature with lethal damage. Once it skips indestructible as the priority loop's check does, remove `"lethal_damage"` from `EventPipeline._NOT_DESTRUCTION` (`pipeline/core.py`). Until then, reading `lethal_damage` as destruction would loop forever (`tools/lethal_loop_probe.py`).
- **MTG-7 (the log):** an `OBJECT_DESTROYED` refused for an indestructible permanent is in `state.event_log` with status `PREVENTED`. A log line built from events should skip prevented events. Auto-pay's `TAP` and `LIFE_CHANGE` events now reach the log too.
- **MTG-18 (`stack.py`):** the text resolver's "each opponent discards N" and "target player discards N" (`stack.py:1180`, `:1206`) now ask the discarding player. No served card reaches them.
- **The MTG track (`turn.py`, no W4 owner):** the cleanup step builds a card-less `DISCARD` to hand size (`turn.py:420-428`) and never emits it, because `run_turn`'s callers drop its events. Magic does not enforce the maximum hand size (CR 514.1). Emitted, it would now ask the player.
- **Card files, no owner named (unserved):**
  - Ego Drain's `discard_to_exile` is unread, so it discards to the graveyard where the card exiles (`wilds_of_eldraine.py:6369`).
  - Seven Bloomburrow cards read `turn_data['life_lost_turn_<turn>_<player>']`, which nothing writes, and could read `life_lost_this_turn` (PLAN §7): Star Charter (`:2123`), Starlit Soothsayer (`:3013`), Flamecache Gecko (`:3326`), Frilled Sparkshooter (`:3348`), Cindering Cutthroat (`:4374`), Fireglass Mentor (`:4458`), Lunar Convocation (`:4611`).
  - This unit met no `ADD_MANA` or `MANA_PRODUCED` reader.
- **Pre-existing, one line:** ruff F401 in this unit's files, the same 6 at the base and the head: `activated.py:39` `field`, `combat.py:18` `Enum` and `auto`, `:21` `CardType`, `:27` `Step`, and `core.py:325` `process_pending_triggers` (outside the PREVENT phase).
